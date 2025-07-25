// 3. school-district.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import * as fs from 'fs';
import * as csv from 'csv-parser';
import { SchoolDistrictModel } from '../models';
import { SCHOOL_DISTRICT_PROVIDER } from '../providers';

@Injectable()
export class SchoolDistrictService {
  constructor(
    @Inject(SCHOOL_DISTRICT_PROVIDER)
    private readonly schoolDistrictModel: Model<SchoolDistrictModel>
  ) {}

  async upsertMany(districts: any[]) {
    const ops = districts.map((d) => ({
      updateOne: {
        filter: { objectId: d.objectId },
        update: { $set: d },
        upsert: true
      }
    }));
    return this.schoolDistrictModel.bulkWrite(ops);
  }

  async unzipAndParseCSV(zipPath: string, targetCsvName: string): Promise<any[]> {
    const records: any[] = [];
    return new Promise((resolve, reject) => {
      fs.createReadStream(zipPath)
        .pipe(csv())
        .on('data', (data) => records.push(data))
        .on('end', () => resolve(records))
        .on('error', reject);
    });
  }

  async isValidDistrict(record: any): Promise<boolean> {
    const gslo = record.GSLO?.trim();
    const gshi = record.GSHI?.trim();
    const operationalSchools = record.OPERATIONAL_SCHOOLS;

    const lowerGrades = ['PK', 'KG', '01', '02', '03', '04', '05', '06', '07', '08'];
    if (lowerGrades.includes(gshi)) return false;
    if (gslo === 'AE') return false;
    if (operationalSchools === '0') return false;
    return true;
  }

  async migrateData() {
    const zipPath = './ccd_lea_029_2324_w_1a_073124.zip';
    const targetCsvName = 'ccd_lea_029_2324_w_1a_073124.txt';
    const allRecords = await this.unzipAndParseCSV(zipPath, targetCsvName);
    const filtered = allRecords.filter(this.isValidDistrict);
    const districts = filtered.map((r) => ({
      objectId: new Types.ObjectId(),
      objectType: 'district',
      displayName: r.LEA_NAME,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    await this.schoolDistrictModel.insertMany(districts);
  }
}
