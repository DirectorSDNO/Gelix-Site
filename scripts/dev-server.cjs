const args = process.argv.slice(2);

const readArgument = (name) => {
  const exactIndex = args.indexOf(`--${name}`);
  if (exactIndex !== -1) return args[exactIndex + 1];
  const prefixed = args.find((argument) => argument.startsWith(`--${name}=`));
  return prefixed?.slice(name.length + 3);
};

const host = readArgument('host') || process.env.HOST || '0.0.0.0';
const portArgument = readArgument('port');
const port = Number(portArgument || process.env.PORT || 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`Invalid development server port: ${portArgument}`);
  process.exit(1);
}

process.env.HOST = host;
process.env.PORT = String(port);
process.env.BROWSER = 'none';

require('react-scripts/scripts/start');
