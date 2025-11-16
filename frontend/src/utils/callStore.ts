import { Ref } from "vue";

export async function callStore (
  STORE: any, 
  actionName: string, 
  actionArgs: any[], 
  isLoaded: Ref<boolean>, 
  callback: () => void
) { 
  isLoaded.value = false

  await STORE[actionName](...actionArgs)
    .then((isSuccess: boolean) => {
      isLoaded.value = isSuccess
    })

  if(isLoaded.value) 
    callback()
}




