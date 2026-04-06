import { Component, OnInit } from "@angular/core";
import { Auth } from "../../../services/auth-services/auth";
import { Router } from "@angular/router";

@Component({
  selector: "app-logout",
  standalone: true,
  imports: [],
  templateUrl: "./logout.html",
  styleUrl: "./logout.css",
})
export class Logout implements OnInit {
  constructor(private authService: Auth, private router: Router) {}

  ngOnInit() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(["/login"]);
      },
      error: (err) => {
        console.error("Logout failed", err);
        this.router.navigate(["/"]);
      },
    });
  }
}
