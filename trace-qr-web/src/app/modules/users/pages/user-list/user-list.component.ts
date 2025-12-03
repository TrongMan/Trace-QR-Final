import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  UserService,
  UserItem,
} from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Me } from '../../../../core/models/auth.models';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss'],
})
export class UserListComponent implements OnInit {
  loading = false;
  error: string | null = null;
  users: UserItem[] = [];

  me: Me | null = null; // <<< để dùng trong template

  constructor(
    private userService: UserService,
    private auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.fetch();

    // lấy user hiện tại
    this.auth.me$.subscribe((m) => (this.me = m));
  }

  fetch(): void {
    this.loading = true;
    this.error = null;

    this.userService.list().subscribe({
      next: (res) => {
        this.users = res || [];
        this.loading = false;
      },
      error: () => {
        this.error = 'Không thể tải danh sách người dùng.';
        this.loading = false;
      },
    });
  }

  getRoleLabel(u: UserItem): string {
    switch (u.role) {
      case 'admin':
        return 'Quản trị viên';
      case 'staff':
        return 'Nhân viên';
      case 'user':
        return 'Người dùng';
      default:
        return u.role || 'Không rõ';
    }
  }

  toggleActive(u: UserItem): void {
    const next = !u.isActive;
    this.userService.toggleActive(u.id, next).subscribe({
      next: (updated) => {
        u.isActive = updated.isActive;
      },
    });
  }

  changeRole(user: UserItem, newRole: string): void {
    if (!newRole || newRole === user.role) return;

    this.userService.updateRole(user.id, newRole).subscribe({
      next: (updated) => {
        user.role = updated.role;
      },
      error: (err) => {
        console.error('Update role failed', err);
      },
    });
  }

  deleteUser(u: UserItem): void {
    if (!confirm(`Xóa user "${u.email}"?`)) return;

    this.userService.delete(u.id).subscribe({
      next: () => {
        this.users = this.users.filter((x) => x.id !== u.id);
      },
    });
  }

  // nút "Profile của tôi" trong bảng
  gotoMyProfile(): void {
    this.router.navigate(['/account/profile']);
  }
}