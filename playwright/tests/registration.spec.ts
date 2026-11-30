import { test, expect } from '../fixtures/test';
import { newTestUser } from '../utils/api';

test.describe('Registration', () => {
  test('a new user can register and then log in', async ({ registerPage, loginPage }) => {
    const user = newTestUser();

    await registerPage.goto();
    await registerPage.register(user);

    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await loginPage.expectLoggedIn();
  });

  const invalidCases: Array<{
    name: string;
    email?: string;
    password: string;
    repeatPassword: string;
    error: string;
  }> = [
    {
      name: 'invalid email',
      email: 'nobody',
      password: 'Str0ng!Passw0rd',
      repeatPassword: 'Str0ng!Passw0rd',
      error: 'Email address is not valid.',
    },
    {
      name: 'short password',
      password: 'abc',
      repeatPassword: 'abc',
      error: 'Password must be 5-40 characters long.',
    },
    {
      name: 'passwords do not match',
      password: 'Str0ng!1',
      repeatPassword: 'Str0ng!2',
      error: 'Passwords do not match',
    },
  ];

  for (const invalidCase of invalidCases) {
    test(`rejects ${invalidCase.name}`, async ({ registerPage }) => {
      const user = newTestUser();
      await registerPage.goto();
      await registerPage.fillForm({
        email: invalidCase.email ?? user.email,
        password: invalidCase.password,
        repeatPassword: invalidCase.repeatPassword,
      });

      await expect(registerPage.error(invalidCase.error)).toBeVisible();
      await expect(registerPage.registerButton).toBeDisabled();
    });
  }

  test('all valid input enables Register (break-it check)', async ({ registerPage }) => {
  await registerPage.goto();
  await registerPage.fillForm(newTestUser());
  await expect(registerPage.registerButton).toBeEnabled();
});
});

    