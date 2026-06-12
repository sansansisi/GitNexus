import { UserService } from '../services/UserService'

@Entry
@Component
struct Index {
  @State count: number = 0
  private service: UserService = new UserService()

  build() {
    Column() {
      Text(this.service.title())
      Button('Save').onClick(() => {
        this.service.save(this.count)
      })
    }
  }
}
