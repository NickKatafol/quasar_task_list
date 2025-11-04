
/**
 * validation of the min string length
 * @param {string} min string length
 * @returns {string} error responce
 */
function min(limit: number) {
  return (val: string): string => {
    if (val?.length < limit && val?.length > 0)
      return `minimum line length: ${limit} characters`;
    return ''
  }
}

/**
 * validation of the max string length
 * @param {string} max string length
 * @returns {string} error responce
 */
function max(limit: number) {
  return (val: string): string => {
    if (val?.length > limit)
      return `maximum line length: ${limit} characters`;
    return ''
  }
}

/**
 * validation of the file format
 * @param {string} fotmats allowed
 * @returns {string} error responce
 */
function acceptableFileTypes(formats: string[]) {
  return (val: any): string => {
    const fileName = val.name;
    const fileType = fileName.split('.').pop() || '';

    if (!formats.includes(fileType))
      return `Get allowed only ${formats.join(', ')}. Not the ${fileType}.`;
    return '';
  }
}


export { min, max, acceptableFileTypes }

