import * as migration_20261206_110345_initial from './20261206_110345_initial';

export const migrations = [
  {
    up: migration_20261206_110345_initial.up,
    down: migration_20261206_110345_initial.down,
    name: '20261206_110345_initial'
  },
];
