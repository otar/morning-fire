// The command to register a new user. The route validated the fields (D-30).
export default class RegisterUser {
  /** @param {{ userUlid: string, email: string }} fields */
  constructor({ userUlid, email }) {
    this.userUlid = userUlid;
    this.email = email;
  }
}
