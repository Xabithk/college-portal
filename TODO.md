# Class-wise Filtering Across Admin Pages

## Backend Changes
- [x] 1. Rename Student `department` field → `course` (model + migration `0003_rename_department_student_course`)
- [x] 2. Add `course` filter to `attendance/views.py` (incl. `mark_all_present`)
- [x] 3. Add `course` filter to `results/views.py`
- [x] 4. Add `course` filter to `fees/views.py`
- [x] 5. Add `course` filter to `students/views.py`
- [x] 6. Add `course` filter to `wallet/views.py`
- [x] 7. Update serializers (`students/serializers.py`, `accounts/serializers.py`) to expose `course`
- [x] 8. Update `seed_data.py` to use `course`

## Frontend Changes
- [x] 9. Update `constants.js` (DEPARTMENTS → COURSES)
- [x] 10. Update `ClassFilter.jsx` (Course label/param)
- [x] 11. Add class filter to `Students.jsx`
- [x] 12. Add class filter to `Attendance.jsx`
- [x] 13. Add class filter to `Results.jsx`
- [x] 14. Add class filter to `Fees.jsx`
- [x] 15. Add class filter to `AddStudent.jsx`
- [x] 16. Update `student/Dashboard.jsx` to use `course`
- [x] 17. Update `admin/StudentDashboard.jsx` to use `course`
- [x] 18. Update `student/Profile.jsx` (course + ID card download wired)

## Excel/CSV Export Buttons
- [x] 19. Students page — Excel download (verified present)
- [x] 20. Attendance page — CSV export
- [x] 21. Results page — export
- [x] 22. Fees page — CSV export + receipt PDF

## ID Card Download
- [x] 23. Student Profile — ID card download wired to `generateIDCardPDF`

## Verification
- [x] 24. Run `python manage.py check` (no issues)
- [x] 25. Run `npm run build` (build succeeded)
- [x] 26. Apply migration `0003_rename_department_student_course` (OK)
