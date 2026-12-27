# AI Fitness Coach

Mobile-first web app for real-time exercise analysis. Pose detection runs entirely in the browser with MediaPipe Tasks Vision. There is no backend, account system, or video upload.

The original Python desktop detector remains in the repository root and is unchanged.

## Exercises

| Exercise | Type | Preferred camera view |
| --- | --- | --- |
| Squats | reps | side |
| Push-ups | reps | side |
| Plank | hold | side |
| Bicep curls | reps | front or side |
| Lunges | reps | side |
| Deadlift | reps | side |
| Jumping jacks | reps | front |
| Glute bridge | reps | side |
| Shoulder press | reps | front |
| Calf raises | reps, experimental | side or rear |
| Side plank | hold | front or side |
| High knees | reps | front |

Calf raises are marked experimental because heel lift is a small 2D motion. The app never claims to measure force, load, spinal curvature, or injury risk from pose landmarks.

## Local development

```bash
cd web
npm install
npm run dev
```

`npm install` copies the MediaPipe WASM runtime into `public/mediapipe/wasm` and downloads the pose landmarker model if it is missing.

Open the local URL on a laptop, or on a phone on the same network. Camera access requires HTTPS or `localhost`.

```bash
npm test
npm run typecheck
npm run build
npm run preview
```

## Verification checklist

- [ ] App loads without a backend
- [ ] Camera permission prompt appears and the live preview starts
- [ ] Front/rear camera switch works on a phone
- [ ] Video file upload plays and is analyzed locally
- [ ] Skeleton overlay tracks 33 pose landmarks
- [ ] FPS and GPU/CPU delegate are visible
- [ ] No-person state shows “Position yourself in front of the camera.”
- [ ] Form score stays blank when landmarks are missing or confidence is low
- [ ] Pause, resume, and reset session work
- [ ] Each of the 12 exercises can be selected and produces live feedback
- [ ] Session summary appears after reset
- [ ] Privacy note is visible

## Real-world camera validation

Unit tests cover geometry, scoring, missing landmarks, reset behavior, and synthetic exercise cycles. These still need physical camera testing:

- All 12 exercises, with the recommended camera view
- Side-view squat depth, torso lean, and knee tracking
- Push-up body line on the floor
- Plank and side-plank hip alignment
- Lunge depth with both legs visible
- Deadlift hinge from a true side view
- Jumping jacks and high knees from a front view
- Glute bridge filmed from floor height
- Shoulder press lockout and left/right symmetry
- Calf raises, especially heel visibility and small range of motion
- Low light, loose clothing, and partial occlusion

## Static deployment

Build the static site:

```bash
cd web
npm run build
```

The production files are written to `web/dist`. The Vite `base` is `./`, so the same build works at a domain root or in a subdirectory.

### Cloudflare Pages

1. Create a Pages project from this repository.
2. Set the root directory to `web`.
3. Build command: `npm run build`
4. Output directory: `dist`

### GitHub Pages

The repository workflow `.github/workflows/pages.yml` builds `web/` and publishes `web/dist`.

After Pages is enabled for GitHub Actions, the site is available at:

`https://co0p3rs.github.io/ai-gym-posture-detector/`

Vite `base` is `./`, so assets resolve correctly in that subdirectory.

Do not commit secrets. This app has none.

## Architecture

- `src/camera` — camera and device handling
- `src/pose` — MediaPipe landmarker, overlay, pose quality
- `src/geometry` — angles, landmarks, smoothing
- `src/exercises` — analyzer interface and 12 exercise engines
- `src/scoring` — form score and grades
- `src/state` — session snapshot helpers
- `src/components` — dashboard UI

## Privacy

Camera frames are processed locally and are not stored or transmitted. The browser downloads only the app assets and the pose model.
