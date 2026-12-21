import assert from 'node:assert/strict'
import test from 'node:test'
import { calendarDate, formatMaintenanceDate, localToday } from '../src/lib/dates.ts'

test('maintenance dates keep their calendar day in the list, details and edit inputs', () => {
  for (const value of ['2026-03-07', '2026-03-07T00:00:00.000Z']) {
    assert.equal(calendarDate(value), '2026-03-07')
    assert.equal(formatMaintenanceDate(value), 'Mar 7, 2026')
    assert.equal(formatMaintenanceDate(value, 'long'), 'March 7, 2026')
  }
  assert.equal(formatMaintenanceDate('2026-05-09T00:00:00.000Z'), 'May 9, 2026')
  assert.equal(formatMaintenanceDate('2024-02-29'), 'Feb 29, 2024')
})

test('unavailable dates leave inputs empty and show a dash', () => {
  for (const value of [null, '', 'bad date', '2025-02-29']) {
    assert.equal(calendarDate(value), '')
    assert.equal(formatMaintenanceDate(value), '—')
  }
})

test('new logs default to the local day', () => {
  const now = new Date()
  assert.equal(localToday(), now.toLocaleDateString('sv-SE'))
})
