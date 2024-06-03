import * as mongoose from 'mongoose';

const schoolSchema = new mongoose.Schema({
  Id: {
    type: String
  },
  Level: {
    type: String
  },
  Name: {
    type: String
  },
  City: {
    type: String
  },
  State: {
    type: String
  },
  Mascot: {
    type: String
  }

});

export const SchoolSchema = schoolSchema;
