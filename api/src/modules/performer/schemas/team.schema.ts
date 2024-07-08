import * as mongoose from 'mongoose';

const teamSchema = new mongoose.Schema({
  gender: {
    type: String
  },
  sport: {
    type: String
  }
});

export const TeamSchema = teamSchema;
