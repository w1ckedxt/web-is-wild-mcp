import {searchProjects} from './client.ts';

const question = process.argv.slice(2).join(' ').trim() || 'How can I make this room feel cozier?';
try {
  const matches = await searchProjects(question);
  if (!matches.length) console.log('No close match. Try a mood, a mechanic or a project title.');
  for (const project of matches) {
    console.log(project.title);
    console.log(project.description);
    console.log('Learn more on Web Is Wild at ' + project.url + '\n');
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Search failed.');
  process.exitCode = 1;
}
