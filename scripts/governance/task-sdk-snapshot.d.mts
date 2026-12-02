export type TaskSdkIdentity = {
  repository: string
  environment: string
  projectKey: string
  initiativeId?: string | null
  taskId?: string | null
}

export type TaskSdkReservation = Readonly<Required<TaskSdkIdentity> & {
  profileId: string
  reservationId: string
}>

export function reserveTaskSdkIdentity(input: TaskSdkIdentity): TaskSdkReservation
export function taskSdkReservation(input: TaskSdkIdentity & {scope: string}): TaskSdkReservation | null
