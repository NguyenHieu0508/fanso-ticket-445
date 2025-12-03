import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true, strict: true })
export class USCities extends Document {
  @Prop({ required: true, index: true })
    id: string;

  @Prop({ required: true })
    city: string;

  @Prop({ required: true })
    city_asci: string;

  @Prop()
    city_alt: string;

  @Prop({ required: true, index: true })
    state_id: string;

  @Prop()
    state_name: string;

  @Prop()
    country_fips: string;

  @Prop()
    country_name: string;

  @Prop()
    country_fips_all: string;

  @Prop()
    country_name_all: string;

  @Prop()
    lat: number;

  @Prop()
    lng: number;

  @Prop()
    population: number;

  @Prop({ required: true, index: true })
    population_proper: number;

  @Prop()
    density: number;

  @Prop()
    source: string;

  @Prop()
    military: boolean;

  @Prop()
    incorporated: boolean;

  @Prop()
    cdp: boolean;

  @Prop()
    timezone: string;

  @Prop()
    ranking: number;

  @Prop()
    zips: string;

  @Prop()
    age_median: number;

  @Prop()
    male: number;

  @Prop()
    female: number;

  @Prop()
    married: number;

  @Prop()
    family_size: number;

  @Prop()
    income_household_median: number;

  @Prop()
    income_household_six_figure: number;

  @Prop()
    home_ownership: number;

  @Prop()
    home_value: number;

  @Prop()
    rent_median: number;

  @Prop()
    education_college_or_above: number;

  @Prop()
    labor_force_participation: number;

  @Prop()
    unemployment_rate: number;

  @Prop()
    race_white: number;

  @Prop()
    race_black: number;

  @Prop()
    race_asian: number;

  @Prop()
    race_native: number;

  @Prop()
    race_pacific: number;

  @Prop()
    race_other: number;

  @Prop()
    race_multiple: number;
}

export const USCitiesSchema = SchemaFactory.createForClass(USCities);
