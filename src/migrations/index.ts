import * as migration_20260716_145312 from './20260716_145312';
import * as migration_20260719_151954 from './20260719_151954';
import * as migration_20260816_075509 from './20260816_075509';
import * as migration_20260919_000001 from './20260919_000001';
import * as migration_20260920_000001 from './20260920_000001';
import * as migration_20261014_000001 from './20261014_000001';
import * as migration_20261021_000001 from './20261021_000001';
import * as migration_20261021_000002 from './20261021_000002';
import * as migration_20261129_000001 from './20261129_000001';
import * as migration_20261214_000001 from './20261214_000001';

export const migrations = [
  {
    up: migration_20260716_145312.up,
    down: migration_20260716_145312.down,
    name: '20260716_145312',
  },
  {
    up: migration_20260719_151954.up,
    down: migration_20260719_151954.down,
    name: '20260719_151954',
  },
  {
    up: migration_20260816_075509.up,
    down: migration_20260816_075509.down,
    name: '20260816_075509'
  },
  {
    up: migration_20260919_000001.up,
    down: migration_20260919_000001.down,
    name: '20260919_000001'
  },
  {
    up: migration_20260920_000001.up,
    down: migration_20260920_000001.down,
    name: '20260920_000001'
  },
  {
    up: migration_20261014_000001.up,
    down: migration_20261014_000001.down,
    name: '20261014_000001'
  },
  {
    up: migration_20261021_000001.up,
    down: migration_20261021_000001.down,
    name: '20261021_000001'
  },
  {
    up: migration_20261021_000002.up,
    down: migration_20261021_000002.down,
    name: '20261021_000002'
  },
  {
    up: migration_20261129_000001.up,
    down: migration_20261129_000001.down,
    name: '20261129_000001'
  },
  {
    up: migration_20261214_000001.up,
    down: migration_20261214_000001.down,
    name: '20261214_000001',
  },
];
