const validateLogin = ({ email, motDePasse }) => {
  if (typeof email !== 'string' || !email.trim()) return 'Email is required';
  if (typeof motDePasse !== 'string' || !motDePasse) return 'Password is required';
  return null;
};

module.exports = { validateLogin };