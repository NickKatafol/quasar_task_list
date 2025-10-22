export default function (ff: () => unknown, silence_ms: number) {
  let stopLastOne: any = null;
  
  return (...args: unknown[]) => {
    clearTimeout(stopLastOne);
    // @ts-expect-error: TS is smart too mach
    stopLastOne = setTimeout(() => ff(...args), silence_ms);
  }
}