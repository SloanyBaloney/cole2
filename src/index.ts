export function greet(name?: string) {
  return `Hello, ${name ?? 'World'} from cole2!`;
}

export default greet;
