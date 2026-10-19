import hosting from '../.openai/hosting.json';
// This identity belongs only to the isolated owner acceptance Site.
export const staging = hosting.project_id === 'appgprj_6ad5e0b84d788191a766219cf25f0b98';
export const stagingOrigin = 'https://nathlab-private-staging.prof-nath.chatgpt.site';
