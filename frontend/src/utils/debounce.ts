export default function (ff: Function, silence_ms: number) {
  let stopLastOne: any = null;
  
  return (...args: any[]) => {
    clearTimeout(stopLastOne);
    
    stopLastOne = setTimeout(() => ff(...args), silence_ms);
  }
}