import * as migration_20261127_131415_initial from './20261127_131415_initial';
import * as migration_20261127_133202_cloudinary_prefix from './20261127_133202_cloudinary_prefix';
import * as migration_20261128_094259_project_mockups from './20261128_094259_project_mockups';
import * as migration_20261128_105631_about_toolkit from './20261128_105631_about_toolkit';

export const migrations = [
  {
    up: migration_20261127_131415_initial.up,
    down: migration_20261127_131415_initial.down,
    name: '20261127_131415_initial',
  },
  {
    up: migration_20261127_133202_cloudinary_prefix.up,
    down: migration_20261127_133202_cloudinary_prefix.down,
    name: '20261127_133202_cloudinary_prefix',
  },
  {
    up: migration_20261128_094259_project_mockups.up,
    down: migration_20261128_094259_project_mockups.down,
    name: '20261128_094259_project_mockups',
  },
  {
    up: migration_20261128_105631_about_toolkit.up,
    down: migration_20261128_105631_about_toolkit.down,
    name: '20261128_105631_about_toolkit'
  },
];
