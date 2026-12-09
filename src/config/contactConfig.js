/**
 * Organizers and contact details. Never fabricate a name, phone or email.
 * Person entry: { name: '', role: '', email: null, phone: null }
 */

export const contactConfig = {
  organizingCommittee: [],
  facultyCoordinators: [],
  studentCoordinators: [],
  email: null, // falls back to eventConfig.officialEmail
  phones: [], // e.g. ['+91 …']
  address: null, // institutional address, once confirmed
  contactSubject: 'Ashwamedha CTF Enquiry',
}
