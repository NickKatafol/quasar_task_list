import type { ITaskItemField } from "src/types/TaskTypes";

/**
 * converting the field sizes to the tailwind "width" CSS parameter
 * @param {ITaskItemField['size']} sizes of the field
 */
export default function (size: ITaskItemField['size']): string {
  const arr = ['w-[0%]', 'w-[8.33%]', 'w-[16.66%]', 'w-[25%]', 'w-[33.33%]', 'w-[41.66%]', 'w-[50%]', 'w-[58.33%]', 'w-[66.66%]', 'w-[75%]', 'w-[83.33%]', 'w-[91.66%]', 'w-[100%]'];
  let style = '';

  if (size)
    for (const [key, val] of Object.entries(size)) {
      const kk = `${key}:${arr[val]} `;

      if (kk === 'lg:w-[100%] ')
        style += 'lg:w-[100%] ';
      else if (kk === 'lg:w-[50%] ')
        style += 'lg:w-[50%] ';
      else if (kk === 'lg:w-[33.33%] ')
        style += 'lg:w-[33.33%] ';


      else if (kk === 'md:w-[58.33%] ')
        style += 'md:w-[58.33%] ';
      else if (kk === 'md:w-[50%] ')
        style += 'md:w-[50%] ';
      else if (kk === 'md:w-[100%] ')
        style += 'md:w-[100%] ';


      else if (kk === 'sm:w-[100%] ')
        style += 'sm:w-[100%] ';
      else if (kk === 'sm:w-[50%] ')
        style += 'sm:w-[50%] ';

      else if (kk === 'xs:w-[33.33%] ')
        style += 'max-sm:w-[33.33%] ';
      else if (kk === 'xs:w-[100%] ')
        style += 'max-sm:w-[100%] ';
    }
    
  return style;
}