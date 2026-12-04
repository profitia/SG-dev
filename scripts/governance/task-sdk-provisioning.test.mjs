import assert from 'node:assert/strict'
import test from 'node:test'
import {reserveTaskSdkIdentity} from './task-sdk-snapshot.mjs'
import {assertRegisteredTaskSdkReservation} from './task-sdk-provisioning.mjs'

const reservation = reserveTaskSdkIdentity({repository: 'profitia/sg-dev', environment: 'development',
  projectKey: 'SG2', initiativeId: 'NEW-LOCAL-INITIATIVE', taskId: 'NEW-LOCAL-T01'})
const registration = {taskId: reservation.taskId, executionStatus: 'running', reservation}

test('only the existing active registration can materialize its task snapshot', () => {
  assert.deepEqual(assertRegisteredTaskSdkReservation(reservation, registration), reservation)
  for (const invalid of [undefined, {...registration, taskId: 'OTHER-TASK'}, {...registration, executionStatus: 'completed'}]) {
    assert.throws(() => assertRegisteredTaskSdkReservation(reservation, invalid), /PROVISIONED_SDK_PMOS_REGISTRATION_REQUIRED/)
  }
})

test('the same task id cannot be reattached to a different initiative during materialization', () => {
  const otherProfile = reserveTaskSdkIdentity({...reservation, initiativeId: 'OTHER-INITIATIVE'})
  assert.equal(otherProfile.reservationId, reservation.reservationId)
  assert.notEqual(otherProfile.profileId, reservation.profileId)
  assert.throws(() => assertRegisteredTaskSdkReservation(otherProfile, registration), /PROVISIONED_SDK_PMOS_IDENTITY_MISMATCH/)
})
