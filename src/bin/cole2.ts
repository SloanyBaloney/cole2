#!/usr/bin/env node
import { greet } from '../index';

const name = process.argv[2];
console.log(greet(name));
