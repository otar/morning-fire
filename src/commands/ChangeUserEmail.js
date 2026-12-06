// The command to change the email address of a user. The route validated the fields (D-30).
export default class ChangeUserEmail {
  /** @param {{ userUlid: string, email: string }} fields */
  constructor({ userUlid, email }) {
    this.userUlid = userUlid;
    this.email = email;
  }
}
