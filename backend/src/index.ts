import buildApp from './app';

const start = async () => {
  try {
    const app = await buildApp();
    const port = parseInt(process.env.PORT || '3000');
    await app.listen({ port, host: '0.0.0.0' });
    console.log(`Server listening on http://0.0.0.0:${port}`);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();
