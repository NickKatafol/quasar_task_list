export default function (ff: () => any, silence_ms: number) {
  let stopLastOne: any = null;
  
  return (...args: any[]) => {
    clearTimeout(stopLastOne);
    
    stopLastOne = setTimeout(() => ff(...args), silence_ms);
  }
}