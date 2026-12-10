// the home page of each role
export const homeFor = (user) => (user.role === 'client' ? '/client' : '/technicien');