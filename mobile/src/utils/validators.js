// Validators utilitaires pour l'application

export const validators = {
  // Email validation
  email: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Phone validation (African countries)
  phone: (phone) => {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Check for common African country codes and lengths
    const phonePatterns = [
      { code: '225', length: 8 },  // Côte d'Ivoire
      { code: '226', length: 8 },  // Burkina Faso
      { code: '228', length: 8 },  // Togo
      { code: '229', length: 8 },  // Benin
      { code: '221', length: 9 },  // Senegal
      { code: '222', length: 7 },  // Mauritania
      { code: '237', length: 9 },  // Cameroon
      { code: '241', length: 7 },  // Gabon
      { code: '242', length: 7 },  // Congo
      { code: '243', length: 9 },  // DRC
      { code: '234', length: 10 }, // Nigeria
      { code: '233', length: 9 },  // Ghana
      { code: '255', length: 9 },  // Tanzania
      { code: '256', length: 9 },  // Uganda
      { code: '254', length: 9 },  // Kenya
      { code: '250', length: 9 },  // Rwanda
      { code: '260', length: 9 },  // Zambia
      { code: '263', length: 9 },  // Zimbabwe
      { code: '264', length: 9 },  // Namibia
      { code: '265', length: 9 },  // Malawi
      { code: '267', length: 8 },  // Botswana
      { code: '268', length: 8 },  // Eswatini
      { code: '27', length: 9 },   // South Africa
      { code: '258', length: 9 },  // Mozambique
      { code: '251', length: 9 },  // Ethiopia
      { code: '252', length: 8 },  // Somalia
      { code: '20', length: 10 },  // Egypt
      { code: '212', length: 9 },  // Morocco
      { code: '213', length: 9 },  // Algeria
      { code: '216', length: 8 },  // Tunisia
      { code: '218', length: 9 },  // Libya
      { code: '213', length: 9 },  // Algeria
    ];

    // Check if phone starts with country code and has correct length
    for (const pattern of phonePatterns) {
      if (cleaned.startsWith(pattern.code)) {
        const phoneNumber = cleaned.slice(pattern.code.length);
        return phoneNumber.length === pattern.length;
      }
    }

    // If no country code, check if it's a local number (8-10 digits)
    return cleaned.length >= 8 && cleaned.length <= 10;
  },

  // Password validation
  password: (password) => {
    return password && password.length >= 6;
  },

  // Strong password validation
  strongPassword: (password) => {
    if (!password || password.length < 8) return false;
    
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    return hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
  },

  // Name validation
  name: (name) => {
    const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]{2,50}$/;
    return nameRegex.test(name.trim());
  },

  // Amount validation
  amount: (amount) => {
    const num = parseFloat(amount);
    return !isNaN(num) && num > 0 && num <= 10000000; // Max 10M FCFA
  },

  // URL validation
  url: (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },

  // Image file validation
  imageFile: (file) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    return allowedTypes.includes(file.type) && file.size <= maxSize;
  },

  // Required field validation
  required: (value) => {
    return value !== null && value !== undefined && value.toString().trim() !== '';
  },

  // Length validation
  minLength: (value, min) => {
    return value && value.length >= min;
  },

  maxLength: (value, max) => {
    return !value || value.length <= max;
  },

  // Range validation
  range: (value, min, max) => {
    const num = parseFloat(value);
    return !isNaN(num) && num >= min && num <= max;
  },

  // Date validation
  date: (dateString) => {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
  },

  // Age validation (minimum age)
  minAge: (birthDate, minAge = 18) => {
    const birth = new Date(birthDate);
    const today = new Date();
    const age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      return age - 1 >= minAge;
    }
    
    return age >= minAge;
  },
};

// Validation error messages
export const validationMessages = {
  email: 'Veuillez entrer une adresse email valide',
  phone: 'Veuillez entrer un numéro de téléphone valide',
  password: 'Le mot de passe doit contenir au moins 6 caractères',
  strongPassword: 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial',
  name: 'Veuillez entrer un nom valide (2-50 caractères)',
  amount: 'Veuillez entrer un montant valide (positif et inférieur à 10M FCFA)',
  url: 'Veuillez entrer une URL valide',
  imageFile: 'Veuillez sélectionner une image valide (JPEG, PNG, WebP, GIF - max 5MB)',
  required: 'Ce champ est obligatoire',
  minLength: (min) => `Ce champ doit contenir au moins ${min} caractères`,
  maxLength: (max) => `Ce champ ne peut pas dépasser ${max} caractères`,
  range: (min, max) => `La valeur doit être comprise entre ${min} et ${max}`,
  date: 'Veuillez entrer une date valide',
  minAge: (min) => `Vous devez avoir au moins ${min} ans`,
};

// Form validation helper
export const validateForm = (formData, validationRules) => {
  const errors = {};
  
  for (const field in validationRules) {
    const rules = validationRules[field];
    const value = formData[field];
    
    for (const rule of rules) {
      const { type, params = [], message } = rule;
      
      if (type === 'required' && !validators.required(value)) {
        errors[field] = message || validationMessages.required;
        break;
      }
      
      if (value && validators[type]) {
        const isValid = validators[type](value, ...params);
        if (!isValid) {
          errors[field] = message || validationMessages[type];
          break;
        }
      }
    }
  }
  
  return errors;
};
