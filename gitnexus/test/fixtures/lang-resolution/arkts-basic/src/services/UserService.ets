import { UserRepo } from '../models/UserRepo'

export class UserService {
  private repo: UserRepo = new UserRepo()

  title(): string {
    return 'ready'
  }

  save(count: number): void {
    this.repo.persist(count)
  }
}
