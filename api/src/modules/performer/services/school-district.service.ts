import * as fs from 'fs';
import * as csv from 'csv-parser';
import { Injectable } from '@nestjs/common';

const inputFiles = ['ccd_sch_029_2324_w_1a_073124.csv', 'ccd_lea_029_2324_w_1a_073124.csv'];
const validGrades = ['09', '10', '11', '12', '13', 'UG', 'HS', 'MS', 'NA'];

@Injectable()
export class SchoolDistrictService {
  public async isValid(record: any): Promise<boolean> {
    const gslo = record.GSLO?.trim();
    const gshi = record.GSHI?.trim();
    const opSchools = record.OPERATIONAL_SCHOOLS?.trim();
    const hasHighGrades = validGrades.includes(gshi);
    const isAE = gslo === 'AE';
    const hasSchools = Number(opSchools) > 0;
    return hasHighGrades && !isAE && hasSchools;
  }

  public async parseAndFilter(filePath: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const results: any[] = [];
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => {
          if (this.isValid(data)) results.push(data);
        })
        .on('end', () => resolve(results))
        .on('error', reject);
    });
  }

  public async exportToJSON(data: any[], filename: string) {
    fs.writeFileSync(filename, JSON.stringify(data, null, 2));
  }

  public async filterFiles() {
    const allResults: any[] = [];
    // eslint-disable-next-line no-restricted-syntax
    for (const file of inputFiles) {
      // eslint-disable-next-line no-await-in-loop
      const filtered = await this.parseAndFilter(file);
      allResults.push(...filtered);
    }
    await this.exportToJSON(allResults, 'valid_districts.json');
  }
}
