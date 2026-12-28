import type { GithubRepo } from '../../lib/types';
import { Card, Input, ItemToolbar, MiniAdd, PanelHead, moveItem, type TabProps } from './fields';

const pad2 = (value: number): string => String(value).padStart(2, '0');

export default function GitHubTab({ draft, setDraft }: TabProps) {
  const { github } = draft;

  const setGithub = (updater: (current: typeof github) => typeof github) => {
    setDraft((current) => ({ ...current, github: updater(current.github) }));
  };
  const setRepos = (updater: (list: GithubRepo[]) => GithubRepo[]) => {
    setGithub((current) => ({ ...current, repos: updater(current.repos) }));
  };
  const updateRepo = (index: number, patch: Partial<GithubRepo>) => {
    setRepos((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const addRepo = () => setRepos((list) => [...list, { name: '', description: '', language: '', stars: '', url: '' }]);

  return (
    <div class="panel">
      <PanelHead
        kicker="GitHub"
        title={<>Code in <em>the open.</em></>}
        text="A clean list of your public repositories for the GitHub section on the home page. Write each repository the way you would describe it to a new reader: what it does and why it exists. The numeral fields are plain text, so “1.2k” works too."
      />

      <Card title="Profile" subtitle="Shown in the dark card beside the repository list.">
        <div class="field-grid">
          <Input
            label="GitHub username"
            value={github.username}
            onInput={(v) => setGithub((current) => ({ ...current, username: v.replace(/^@/, '') }))}
            placeholder="your-username"
            mono
            hint="Without the @ sign. It appears on the card as @your-username."
          />
          <Input
            label="Profile URL"
            value={github.profileUrl}
            onInput={(v) => setGithub((current) => ({ ...current, profileUrl: v }))}
            placeholder="https://github.com/your-username"
            mono
            hint="Leave empty to use https://github.com/ followed by your username."
          />
          <div class="field field--wide">
            <label class="field">
              <span class="field-label">Section introduction</span>
              <textarea
                class="input"
                rows={3}
                value={github.intro}
                placeholder="One or two sentences about the code you share."
                onInput={(event) => setGithub((current) => ({ ...current, intro: (event.currentTarget as HTMLTextAreaElement).value }))}
              />
              <span class="field-hint">Shown under the section heading. Leave empty to use the default sentence.</span>
            </label>
          </div>
        </div>
      </Card>

      <Card
        title="Repositories"
        subtitle="The order here is the order on the site. Four to six repositories look best."
        tools={<MiniAdd label="Add repository" onClick={addRepo} />}
      >
        {github.repos.length === 0 ? (
          <p class="empty-note">No repositories yet. Add a public repository to start the list.</p>
        ) : (
          <div class="repeat-list">
            {github.repos.map((repo, index) => (
              <div class="repeat-item" key={index}>
                <div class="repeat-item-head">
                  <span class="repeat-item-tag">Repository {pad2(index + 1)}{repo.name ? ` — ${repo.name}` : ''}</span>
                  <ItemToolbar
                    index={index}
                    total={github.repos.length}
                    label="repository"
                    onMove={(direction) => setRepos((list) => moveItem(list, index, index + direction))}
                    onRemove={() => setRepos((list) => list.filter((_, i) => i !== index))}
                  />
                </div>
                <div class="field-grid">
                  <Input label="Name" value={repo.name} onInput={(v) => updateRepo(index, { name: v })} placeholder="low-thrust-toolkit" mono />
                  <Input label="Language" value={repo.language} onInput={(v) => updateRepo(index, { language: v })} placeholder="Python" />
                  <Input label="Stars" value={repo.stars} onInput={(v) => updateRepo(index, { stars: v })} placeholder="128" hint="Plain text. Leave empty to hide the star count." />
                  <Input label="URL" value={repo.url} onInput={(v) => updateRepo(index, { url: v })} placeholder="https://github.com/your-username/low-thrust-toolkit" mono />
                  <div class="field field--wide">
                    <label class="field">
                      <span class="field-label">Description</span>
                      <textarea
                        class="input"
                        rows={2}
                        value={repo.description}
                        placeholder="One sentence about what the repository does."
                        onInput={(event) => updateRepo(index, { description: (event.currentTarget as HTMLTextAreaElement).value })}
                      />
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
