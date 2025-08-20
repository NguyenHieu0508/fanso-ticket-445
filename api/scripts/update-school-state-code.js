/* eslint-disable no-await-in-loop */
const {
  DB
} = require('../migrations/lib');

const US_STATE_AND_TERRITORIES = [
  { name: 'Alabama', code: 'AL' },
  { name: 'Alaska', code: 'AK' },
  { name: 'Arizona', code: 'AZ' },
  { name: 'Arkansas', code: 'AR' },
  { name: 'California', code: 'CA' },
  { name: 'Colorado', code: 'CO' },
  { name: 'Connecticut', code: 'CT' },
  { name: 'Delaware', code: 'DE' },
  { name: 'Florida', code: 'FL' },
  { name: 'Georgia', code: 'GA' },
  { name: 'Hawaii', code: 'HI' },
  { name: 'Idaho', code: 'ID' },
  { name: 'Illinois', code: 'IL' },
  { name: 'Indiana', code: 'IN' },
  { name: 'Iowa', code: 'IA' },
  { name: 'Kansas', code: 'KS' },
  { name: 'Kentucky', code: 'KY' },
  { name: 'Louisiana', code: 'LA' },
  { name: 'Maine', code: 'ME' },
  { name: 'Maryland', code: 'MD' },
  { name: 'Massachusetts', code: 'MA' },
  { name: 'Michigan', code: 'MI' },
  { name: 'Minnesota', code: 'MN' },
  { name: 'Mississippi', code: 'MS' },
  { name: 'Missouri', code: 'MO' },
  { name: 'Montana', code: 'MT' },
  { name: 'Nebraska', code: 'NE' },
  { name: 'Nevada', code: 'NV' },
  { name: 'New Hampshire', code: 'NH' },
  { name: 'New Jersey', code: 'NJ' },
  { name: 'New Mexico', code: 'NM' },
  { name: 'New York', code: 'NY' },
  { name: 'North Carolina', code: 'NC' },
  { name: 'North Dakota', code: 'ND' },
  { name: 'Ohio', code: 'OH' },
  { name: 'Oklahoma', code: 'OK' },
  { name: 'Oregon', code: 'OR' },
  { name: 'Pennsylvania', code: 'PA' },
  { name: 'Rhode Island', code: 'RI' },
  { name: 'South Carolina', code: 'SC' },
  { name: 'South Dakota', code: 'SD' },
  { name: 'Tennessee', code: 'TN' },
  { name: 'Texas', code: 'TX' },
  { name: 'Utah', code: 'UT' },
  { name: 'Vermont', code: 'VT' },
  { name: 'Virginia', code: 'VA' },
  { name: 'Washington', code: 'WA' },
  { name: 'West Virginia', code: 'WV' },
  { name: 'Wisconsin', code: 'WI' },
  { name: 'Wyoming', code: 'WY' },
  // Washington D.C. and territories
  { name: 'District of Columbia', code: 'DC' },
  { name: 'Puerto Rico', code: 'PR' },
  { name: 'Guam', code: 'GU' },
  { name: 'American Samoa', code: 'AS' },
  { name: 'U.S. Virgin Islands', code: 'VI' },
  { name: 'Northern Mariana Islands', code: 'MP' }
];

module.exports = async () => {
  const performers = await DB.collection('performers').find({}).toArray();
  const teams = await DB.collection('teams').find({}).toArray();

  // eslint-disable-next-line no-restricted-syntax
  for (const performer of performers) {
    if (performer.schoolState) {
      const stateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(performer.schoolState))?.code || '';
      await DB.collection('performers').updateOne(
        { _id: performer._id },
        { $set: { schoolStateCode: stateCode } }
      );
    }
  }

  // eslint-disable-next-line no-restricted-syntax
  for (const team of teams) {
    if (team.schoolState) {
      const stateCode = US_STATE_AND_TERRITORIES.find((u) => u.name.includes(team.schoolState))?.code || '';
      await DB.collection('teams').updateOne(
        { _id: team._id },
        { $set: { schoolStateCode: stateCode } }
      );
    }
  }
};
