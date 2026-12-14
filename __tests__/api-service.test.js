const { fetchSkills, createSkill, API_BASE_URL } = require('../api-service');

describe('api-service', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('fetchSkills returns skill data from the API', async () => {
    const skills = [{ id: 1, title: 'Python Tutoring', category: 'Programming', price: 20 }];
    fetch.mockResolvedValue({ ok: true, json: async () => skills });

    await expect(fetchSkills()).resolves.toEqual(skills);
    expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/skills`);
  });

  test('fetchSkills throws when the response is not ok', async () => {
    fetch.mockResolvedValue({ ok: false });
    await expect(fetchSkills()).rejects.toThrow('Failed to fetch skills');
  });

  test('createSkill POSTs the skill as JSON', async () => {
    const newSkill = { title: 'Chess', category: 'Music', price: 5, description: 'Openings' };
    fetch.mockResolvedValue({ ok: true, json: async () => ({ id: 6, ...newSkill }) });

    await expect(createSkill(newSkill)).resolves.toEqual({ id: 6, ...newSkill });
    expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSkill),
    });
  });

  test('createSkill throws when the response is not ok', async () => {
    fetch.mockResolvedValue({ ok: false });
    await expect(createSkill({})).rejects.toThrow('Failed to create skill');
  });
});
