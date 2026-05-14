import { Controller, Get, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("ai")
export class AiController {
  @UseGuards(JwtAuthGuard)
  @Get("preflight/demo")
  preflightDemo() {
    return {
      summary: "Demo AI preflight (wire to Python FastAPI + vision stack).",
      issues: [
        {
          severity: "warning",
          code: "DPI_LOW",
          message: "Raster images below 300 DPI may print soft on litho stock.",
        },
        {
          severity: "info",
          code: "COLOR_SPACE",
          message: "RGB detected — suggest CMYK conversion for coated stock profile.",
        },
      ],
      autoFixAvailable: ["background_removal", "upscale_preview"],
    };
  }
}
