import {
  BadRequestException, HttpException, Injectable, NotFoundException
} from '@nestjs/common';
import { Model } from 'mongoose';
import { EntityNotFoundException, PageableData } from 'src/kernel';
import { InjectModel } from '@nestjs/mongoose';
import { ProxyDto } from 'src/modules/proxy/dtos';
import { Proxy } from 'src/modules/proxy/schemas';
import { promisify } from 'util';
import { exec } from 'child_process';
import { DBLoggerService } from 'src/modules/logger';
import {
  ProxyCreatePayload,
  ProxySearchRequest
} from '../payloads';

const fs = require('fs');

const execAsync = promisify(exec);

/**
   * @important
   * ``` Run the two commands below to create a dynamic folder and grant permissions ```
   * sudo mkdir -p /etc/nginx/dynamic-proxy
   * sudo touch /etc/nginx/dynamic-proxy/default.conf
   * sudo chown -R $user:$user /etc/nginx/dynamic-proxy
   *
   * sudo visudo
   ``` Replace $user with your User ```
   * $user ALL=(ALL) NOPASSWD: /usr/sbin/nginx -t, /usr/sbin/service nginx reload
   ``` to enter the command (sudo nginx -t, sudo service nginx reload) without password ```
   *
   ``` Add this line to your .conf file -> server {} to load dynamic configurations ```
   * include /etc/nginx/dynamic-proxy/*.conf;
   */

@Injectable()
export class AdminProxyService {
  constructor(
    @InjectModel(Proxy.name) private proxyModel: Model<Proxy>,
    private readonly logger: DBLoggerService
  ) { }

  public async search(
    req: ProxySearchRequest
  ): Promise<PageableData<ProxyDto>> {
    const query = {} as any;

    let sort = {
      createdAt: -1
    } as any;

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.proxyModel
        .find(query)
        .sort(sort)
        .lean()
        .limit(req.limit)
        .skip(req.offset),
      this.proxyModel.countDocuments(query)
    ]);

    return {
      data,
      total
    };
  }

  private async applyNginxConfig(slug: string, targetUrl: string, mode: string = 'proxy') {
    // Validate slug: only allow letters, no numbers or special characters
    if (!slug || !/^[a-zA-Z-]+$/.test(slug)) {
      throw new BadRequestException('Invalid slug. Only letters and hyphens are allowed');
    }
    // eslint-disable-next-line no-useless-escape
    if (!targetUrl || !/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/.test(targetUrl)) {
      throw new BadRequestException('The target URL must be in the correct format');
    }
    const fileName = `${slug}.conf`;
    const filePath = `${process.env.DYNAMIC_NGINX_CONFIG_PATH}/${fileName}`;

    let content: string;

    if (mode === 'redirect') {
      content = `location /${slug} {
        return 301 ${targetUrl};
    }`;
    } else {
      const { hostname } = new URL(targetUrl);
      content = `location /${slug} {
        proxy_pass ${targetUrl};
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_ssl_server_name on;
        proxy_ssl_protocols TLSv1.2 TLSv1.3;
        proxy_ssl_verify off;
        # Ensure requests are seen as coming from "${process.env.DOMAIN}"
        proxy_set_header Host ${hostname};
        # Prevent redirect loops
        proxy_redirect off;
        # Hide 'Location' header to stop forwarding redirects
        proxy_hide_header Location;
    }`;
    }

    try {
      // 1. Delete existing file if it exists
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      // 2. Save temporary file
      fs.writeFileSync(filePath, content);
      // 3. Check Nginx syntax
      await execAsync('sudo nginx -t');
      // 4. Reload Nginx
      await execAsync('sudo service nginx reload');
    } catch (error) {
      // If an error occurs, delete the newly created file to avoid damaging Nginx
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      this.logger.error(error, { context: 'admin-proxy.service' });
      throw new BadRequestException('An error occurred while creating a dynamic proxy!');
    }
  }

  public async create(payload: ProxyCreatePayload): Promise<ProxyDto> {
    const data = {
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const existed = await this.proxyModel.findOne({ slug: data.slug });
    if (existed) throw new HttpException('Slug already existed', 409);
    await this.applyNginxConfig(data.slug, data.targetUrl, data.mode);
    const proxy = await this.proxyModel.create(data);
    return proxy;
  }

  public async findById(id): Promise<ProxyDto> {
    const proxy = await this.proxyModel.findById(id);
    if (!proxy) throw new EntityNotFoundException();
    return proxy;
  }

  public async update(id: string, payload: ProxyCreatePayload): Promise<any> {
    const proxy = await this.proxyModel.findById(id);
    if (!proxy) throw new EntityNotFoundException();
    // remove old config file
    const filePath = `${process.env.DYNAMIC_NGINX_CONFIG_PATH}/${proxy.slug}.conf`;
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    const data = {
      ...payload,
      updatedAt: new Date()
    };
    await this.applyNginxConfig(data.slug, data.targetUrl, data.mode);
    const newData = await this.proxyModel.updateOne({ _id: proxy._id }, data);
    return newData;
  }

  public async delete(id: string) {
    const proxy = await this.proxyModel.findById(id);
    if (!proxy) throw new NotFoundException();
    const filePath = `${process.env.DYNAMIC_NGINX_CONFIG_PATH}/${proxy.slug}.conf`;
    try {
      await this.proxyModel.findByIdAndDelete(id);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      // Reload Nginx
      await execAsync('sudo service nginx reload');
      return { success: true };
    } catch (error) {
      return this.logger.error(error, { context: 'admin-proxy.service' });
    }
  }
}
