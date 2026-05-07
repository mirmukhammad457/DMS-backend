module.exports = {
  '{src,test}/**/*.{ts,tsx,js,jsx}': (filenames) => [
    `eslint --fix ${filenames.map((file) => `"${file}"`).join(' ')}`,
    `prettier --write ${filenames.map((file) => `"${file}"`).join(' ')}`,
  ],
};
