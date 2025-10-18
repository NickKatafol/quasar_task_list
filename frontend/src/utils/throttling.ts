export default function (ff: Function, silence_ms: number) {
  let stopLastOne: any = null;
  let lastTime: number = -1;

  function execution(args: any[]) {
    ff(...args);
    lastTime = Date.now();
  }

  return (...args: any[]) => {
    if (!lastTime) {
      clearTimeout(stopLastOne);
      stopLastOne = setTimeout(() => {
        execution(args);
      }, Math.max(silence_ms - (Date.now() - lastTime), 0));
    } else {
      execution(args);
    }
  }
}
