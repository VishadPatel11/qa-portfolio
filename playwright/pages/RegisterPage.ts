import { expect, Locator, Page } from '@playwright/test';

export class RegisterPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly repeatPassword: Locator;
  readonly securityQuestion: Locator;
  readonly answer: Locator;
  readonly registerButton: Locator;

  constructor(private readonly page: Page) {
    this.email = page.locator('#emailControl');
    this.password = page.locator('#passwordControl');
    this.repeatPassword = page.locator('#repeatPasswordControl');
    this.securityQuestion = page.locator('#securityQuestionControl');
    this.answer = page.locator('#securityAnswerControl');
    this.registerButton = page.locator('#registerButton');
  }

  async goto() {
    const questionsResponse = this.page.waitForResponse(
      (response) =>
        response.url().includes('/api/SecurityQuestions') && response.ok()
    );
    await this.page.goto('/#/register');
    await questionsResponse;
  }

  async chooseSecurityQuestion(question: string) {
    await this.securityQuestion.press('Enter');
    await this.page.getByRole('option', { name: question, exact: true }).click();
  }

  async fillForm(user: { email: string; password: string; repeatPassword?: string }) {
    await this.email.fill(user.email);
    await this.password.fill(user.password);
    await this.repeatPassword.fill(user.repeatPassword ?? user.password);
    await this.chooseSecurityQuestion("Mother's maiden name?");
    await this.answer.fill('test answer');
  }

  async register(user: { email: string; password: string }) {
    await this.fillForm(user);
    const responsePromise = this.page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' && response.url().includes('/api/Users')
    );
    await this.registerButton.click();
    const response = await responsePromise;
    expect(response.status(), `registering ${user.email}`).toBe(201);
  }

  /** Error text under a field; errors only appear after the field loses focus. */
  error(text: string): Locator {
    return this.page.getByText(text, { exact: true });
  }
}