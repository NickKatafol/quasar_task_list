import type { IOnFormCallHolder } from "./InputFormTypes";

export enum ETaskAPIs {
  getTaskCollection = '/tasks',
  getTask = '/tasks/:getTaskId',
  postTask = '/tasks/:postTaskId'
}

export interface IPOSTRequest {     //?
  [key: string]: IOnFormCallHolder
}


