import { ITaskItemField } from "src/types/TaskTypes";

export default function(size: ITaskItemField['size']): string {
  const arr = ['w-[0%]', 'w-[8.33%]', 'w-[16.66%]', 'w-[25%]', 'w-[33.33%]', 'w-[41.66%]', 'w-[50%]', 'w-[58.33%]', 'w-[66.66%]', 'w-[75%]', 'w-[83.33%]', 'w-[91.66%]', 'w-[100%]'];
  let style = ''

  for (let [key, val] of Object.entries(size)) {
    let kk = `${key}:${arr[val]} `

    if (kk === 'md:w-[8.33%] ')
      style += 'md:w-[8.33%] '
    if (kk === 'sm:w-[41.66%] ')
      style += 'sm:w-[41.66%] '
  }

  console.log('====computed_style==', style)

  return style;
}