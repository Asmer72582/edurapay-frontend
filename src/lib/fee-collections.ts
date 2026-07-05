/** User-facing labels for institute-defined fee collections (API still uses "courses"). */

export const FEE_COLLECTIONS_NAV = 'Fee collections'

export const FEE_COLLECTIONS_TITLE = 'Fee collections'

export const FEE_COLLECTIONS_DESCRIPTION =
  'Create tuition, exam fees, bus routes, and more — each with its own amount and installments. Bus fees use the same assign-students and send-payment-link flow as other collections.'

export const COLLECTION_NAME_LABEL = 'Collection name'

export const COLLECTION_NAME_PLACEHOLDER =
  'e.g. Class 10 Tuition, Annual Exam Fee, ID Card Fee, Books & Stationery'

export const COLLECTION_NAME_HINT =
  'One collection per fee program or class group. Examples: College Fee, Exam Fees, ID Card, Library, Transport.'

export const ADD_COLLECTION = 'Add collection'

export const EDIT_COLLECTION = 'Edit collection'

export const SAVE_COLLECTION = 'Save collection'

export const SAVE_COLLECTION_AND_FEES = 'Save collection & fees'

export const NO_COLLECTIONS_YET = 'No collections yet. Add one under Fee collections first.'

export const SEARCH_COLLECTIONS = 'Search collections…'

export const ACTIVE_COLLECTIONS = 'Active collections'

export const ASSIGN_COLLECTIONS_LABEL = 'Fee collections'

export const ASSIGN_COLLECTIONS_HINT =
  'Select one or more collections. Each applies its own fee structure (tuition, exam, books, bus, etc.).'

export const BUS_COLLECTION_LABEL = 'Bus route (multi-stop)'

export const BUS_COLLECTION_PLACEHOLDER = 'e.g. Bus 1 — Dapoli to Khed'

export const BUS_COLLECTION_HINT =
  'One route with different fees per stop. Assign students to their stop from the Students tab.'

export const FEE_COLLECTION_KIND_GENERAL = 'general' as const
export const FEE_COLLECTION_KIND_BUS = 'bus' as const
export type FeeCollectionKind = typeof FEE_COLLECTION_KIND_GENERAL | typeof FEE_COLLECTION_KIND_BUS
