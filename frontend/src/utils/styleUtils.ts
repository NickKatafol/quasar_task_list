import { shallowRef, type ShallowRef } from "vue";

type ASize_styleGenerator = Record<UViewportSize, UFieldSizeRange>
type UViewportSize = 'xs' | 'sm' | 'md' | 'lg';
type UFieldSizeRange = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;


/**
 * set up the <style>
 * @param {size, itemId, formId} of the div
 * @returns { shallowRef<styleEl> } HTMLStyleElement
 */
export function setCSSUp(size: ASize_styleGenerator, itemId: string | number = 'itemId', formId: string | number = 'formId') {
  const styleEl: ShallowRef<HTMLStyleElement | null> = shallowRef(null);

  const style = styleGenerator(size, itemId, formId)
  styleEl.value = document.createElement('style')
  styleEl.value.innerText = style
  document.head.append((styleEl.value))

  return {styleEl}
}


/**
 * generate the @media query
 * @param {size, itemId, formId} of div
 * @returns { string } for <style>
 */
export function styleGenerator(size: ASize_styleGenerator, itemId: string | number = 'itemId', formId: string | number = 'formId'): string {
  function widthRange(size: number) {
    return size / 12 * 100
  }

  if (size && formId !== undefined)
    return `
      @media (width < 40rem) {
        .custom-${itemId || formId}-${formId} {
          width: ${widthRange(size.xs)}%;
        }
      }
      @media (width >=40rem) {
        .custom-${itemId || formId}-${formId} {
          width: ${widthRange(size.sm)}%;
        }
      }
      @media (width >=48rem) {
        .custom-${itemId || formId}-${formId} {
          width: ${widthRange(size.md)}%;
        }
      }
      @media (width >=64rem) {
        .custom-${itemId || formId}-${formId} {
          width: ${widthRange(size.lg)}%;
        }
      }
    `
  return ``
}
