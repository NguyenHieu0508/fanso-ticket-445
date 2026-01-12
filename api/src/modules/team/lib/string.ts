export const addSpacesCamelCase = (input) => {
  // When import it into CamelCase, add a space (HillcrestHighSchool => Hillcrest High School)
  const outPut = input.replace(/([a-z])([A-Z0-9])/g, '$1 $2')
    .replace(/([0-9])([A-Z])/g, '$1 $2');
  return outPut;
};
