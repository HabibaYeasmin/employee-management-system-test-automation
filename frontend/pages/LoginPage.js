export class LoginPage {

    constructor(page) {

        this.page = page;

        this.emailInput = page.getByLabel('Email Address');

        this.passwordInput = page.getByLabel('Password');

        this.loginButton = page.getByRole('button', {
            name: 'Login'
        });

    }

    async open() {

        await this.page.goto('http://localhost:5173');

    }

    async login(email, password) {

        await this.emailInput.fill(email);

        await this.passwordInput.fill(password);

        await this.loginButton.click();

    }

}