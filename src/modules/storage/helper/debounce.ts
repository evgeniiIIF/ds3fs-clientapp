/**
 * Creates a debounced function that delays invoking the provided callback
 * until after the specified delay has passed since the last invocation.
 *
 * @param callback - The function to debounce.
 * @param delay - The number of milliseconds to delay.
 * @returns A debounced version of the provided callback.
 */
export function debounce(
  callback: (...args: any[]) => void,
  delay: number = 300
): (...args: any[]) => void {
  let timer: NodeJS.Timeout | null = null;
  
  return (...args: any[]) => {
    if (timer) {
      clearTimeout(timer);
    }
    
    timer = setTimeout(() => {
      callback(...args);
    }, delay);
  };
}
