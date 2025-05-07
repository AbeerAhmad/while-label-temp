describe("Sign In Page", () => {
  beforeEach(() => {
    // Visit the sign-in page before each test
    cy.visit("/signin");
  });

  it("allows a user to sign in", () => {
    // Fill out the form and submit it
    const emailInput = Cypress.env("CYPRESS_EMAIL") as string;
    const passwordInput = Cypress.env("CYPRESS_PASSWORD") as string;
    const storeName = Cypress.env("CYPRESS_STORE_NAME") as string;
    cy.dataCy("email_input").type(emailInput);
    cy.dataCy("password_input").type(passwordInput);
    cy.dataCy("login_button").click();

    // Check if the sign-in was successful and the user is redirected to the dashboard
    cy.location("pathname", { timeout: 15000 }).should(
      "include",
      "/select-store",
    );

    cy.get("span").contains("View dashboard").should("be.visible");

    cy.get("body").then(($body) => {
      if ($body.find(`span[data-cy=${storeName}]`).length > 0) {
        cy.dataCy(storeName).click();
      } else {
        return cy.get("span").contains("View dashboard").first().click();
      }
    });

    cy.url().should("include", "/dashboard");
  });

  it("shows an error message for invalid credentials", () => {
    // Enter invalid credentials and submit the form
    cy.dataCy("email_input").type("wronguser@example.com");
    cy.dataCy("password_input").type("wrongPassword");
    cy.dataCy("login_button").click();

    // Check for an error message
    cy.dataCy("error_toast")
      .should("be.visible")
      .and("contain", "Incorrect email or password.");
  });

  it("navigates to the sign-up page when the link is clicked", () => {
    cy.dataCy("signup_link").click();
    // Check if the URL is correct
    cy.location("pathname", { timeout: 15000 }).should("include", "/signup");
  });

  it("navigates to the forgot password page when the link is clicked", () => {
    cy.dataCy("forgot_password_link").click();

    // Check if the URL is correct
    cy.location("pathname", { timeout: 15000 }).should(
      "include",
      "/forgot-password",
    );
  });
});

export {};
