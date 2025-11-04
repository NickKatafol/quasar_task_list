// collectTheErrorsToTheMessage
export interface IField_collector {
  warning: string
  type: 'paragraph' | any
  optional: boolean
  content: any 
};

/**
 * collect the form errors to a message
 * @param {IItemField[]} fields
 * @returns { msg: string, unionOfWrong: number[], isSabmitAllowed: boolean }
 */
export function collectTheErrorsToTheMessage(fields: IField_collector[]): { msg: string, unionOfWrong: number[], isSabmitAllowed: boolean } {
  const formsIndexRequired = new Set<number>();
  const formsIndexOptional = new Set<number>();
  const formsIndexGetFielded = new Set<number>();
  const formsIndexError = new Set<number>();
  let msg = ''
  let unionOfWrong: number[] = []

  if (fields)
    for (let i = 0; i < fields.length; i++) {
      let warningsFixed = fields[i]?.warning || { min: '', max: '', acceptType: '' }

      // @ts-expect-error: it was checked above.
      if (!(fields[i].type === 'paragraph' || fields[i].optional))
        formsIndexRequired.add(i);
      if (fields[i]?.optional)
        formsIndexOptional.add(i);
      if (fields[i]?.content && !fields[i]?.warning)
        formsIndexGetFielded.add(i);
      if (fields[i]?.warning)
        formsIndexError.add(i);
    };

  const errorMessage = `you have ${formsIndexError.size} ${formsIndexError.size === 1 ? 'error' : 'errors'}`;

  const unionErrorAndFielded = formsIndexError.union(formsIndexGetFielded);
  const requiredAndEmptyYet = formsIndexRequired.difference(unionErrorAndFielded);
  const emptyValueMessage = `you have ${requiredAndEmptyYet.size} unfilled ${requiredAndEmptyYet.size === 1 ? 'field' : 'fields'}`;

  msg = `${formsIndexError.size ? errorMessage : ''} ${(formsIndexError.size && requiredAndEmptyYet.size) ? " & " : ""} ${requiredAndEmptyYet.size ? emptyValueMessage : ''}`;
  const isSabmitAllowed: boolean = !(formsIndexError.size + requiredAndEmptyYet.size)

  const UnfieldedFormIndexes = formsIndexRequired.difference(formsIndexGetFielded);
  unionOfWrong = [...UnfieldedFormIndexes];

  return { msg, unionOfWrong, isSabmitAllowed }
}


