from fastapi.testclient import TestClient


def _auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_health_and_ready(client: TestClient) -> None:
    assert client.get("/health").status_code == 200
    assert client.get("/ready").status_code == 200


def test_register_duplicate_and_invalid_login(client: TestClient) -> None:
    res = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Ananya Rao", "email": "ananya@example.com", "password": "strongpassword123"},
    )
    assert res.status_code == 201
    body = res.json()
    assert body["user"]["email"] == "ananya@example.com"
    assert body["user"]["onboarding_completed"] is False

    dup = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Ananya Rao", "email": "ananya@example.com", "password": "strongpassword123"},
    )
    assert dup.status_code == 409

    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "ananya@example.com", "password": "wrongpassword"},
    )
    assert bad_login.status_code == 401


def test_full_8_step_onboarding_backward_edit_and_dashboard(client: TestClient) -> None:
    reg = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Karthik Palla", "email": "karthik@example.com", "password": "password123"},
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]

    steps = {
        1: {"fullName": "Karthik Palla", "preferredName": "Karthik", "education": "Undergraduate", "language": "English", "timezone": "(GMT+05:30) India"},
        2: {"university": "IIT Hyderabad", "degree": "B.Tech", "department": "CSE", "year": "3rd Year", "semester": "Sem 6", "cgpa": "8.9", "targetCgpa": "9.2", "subjects": ["Algorithms", "OS"]},
        3: {"careers": ["Artificial Intelligence"], "mainGoal": "Artificial Intelligence", "haveSkills": ["Python"], "learnSkills": ["PyTorch", "RAG"], "milestone": "ML Internship"},
        4: {"githubConnected": True, "projects": [{"title": "StudyRAG", "description": "PDF Q&A", "tech": "Python", "link": ""}]},
        5: {"interned": True, "internships": [{"company": "LabAI", "role": "ML Intern", "duration": "3m", "highlights": "Trained models"}]},
        6: {"achievementTypes": ["Hackathons"], "achievements": ["1st Place Hack"]},
        7: {"studyTime": "Morning", "sessionLength": "60 mins", "hours": 24, "days": ["Mon", "Wed", "Fri"]},
        8: {"tone": "Direct & Practical", "focusAreas": ["Projects"], "nudges": True},
    }

    # Save steps 1..4, verify resume progress at step 5 (50%)
    for step_num in range(1, 5):
        r = client.put(f"/api/v1/onboarding/steps/{step_num}", json={"response_data": steps[step_num], "is_completed": True}, headers=_auth_headers(token))
        assert r.status_code == 200

    prog = client.get("/api/v1/onboarding/progress", headers=_auth_headers(token)).json()
    assert prog["current_step"] == 5
    assert prog["completion_percentage"] == 50

    # Backward edit on Step 2
    updated_step2 = dict(steps[2], semester="Sem 7")
    client.put("/api/v1/onboarding/steps/2", json={"response_data": updated_step2, "is_completed": True}, headers=_auth_headers(token))

    # Complete steps 5..8
    for step_num in range(5, 9):
        r = client.put(f"/api/v1/onboarding/steps/{step_num}", json={"response_data": steps[step_num], "is_completed": True}, headers=_auth_headers(token))
        assert r.status_code == 200

    done = client.post("/api/v1/onboarding/complete", headers=_auth_headers(token))
    assert done.status_code == 200
    assert done.json()["onboarding_completed"] is True

    student = client.get("/api/v1/students/me", headers=_auth_headers(token)).json()
    assert student["semester"] == "Sem 7"
    assert student["onboardingCompleted"] is True

    overview = client.get("/api/v1/dashboard/overview", headers=_auth_headers(token)).json()
    assert overview["greetingName"] == "Karthik"
    assert overview["mainGoalLabel"] == "Artificial Intelligence"
    assert overview["achievementsCount"] == 1
    assert overview["internshipsCount"] == 1
    assert overview["projectsCount"] == 1
    assert "PyTorch" in overview["skillGapList"]


def test_student_isolation_and_refresh_logout(client: TestClient) -> None:
    a = client.post("/api/v1/auth/register", json={"full_name": "Student A", "email": "a@example.com", "password": "password123"}).json()
    b = client.post("/api/v1/auth/register", json={"full_name": "Student B", "email": "b@example.com", "password": "password123"}).json()

    client.patch("/api/v1/students/me", json={"mainGoal": "Data Science"}, headers=_auth_headers(a["access_token"]))
    b_profile = client.get("/api/v1/students/me", headers=_auth_headers(b["access_token"])).json()
    assert b_profile["mainGoal"] == ""

    # Refresh rotation & logout revocation
    refresh_res = client.post("/api/v1/auth/refresh")
    assert refresh_res.status_code == 200
    assert refresh_res.json()["access_token"]

    logout_res = client.post("/api/v1/auth/logout")
    assert logout_res.status_code == 204
    after_logout = client.post("/api/v1/auth/refresh")
    assert after_logout.status_code == 401


def test_career_hub_internships_crud_and_discovery(client: TestClient) -> None:
    reg = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Meera Nair", "email": "meera@example.com", "password": "password123"},
    ).json()
    token = reg["access_token"]

    client.patch(
        "/api/v1/students/me",
        json={"mainGoal": "UI/UX Design", "haveSkills": ["Figma"], "learnSkills": ["Design Systems"]},
        headers=_auth_headers(token),
    )

    # Create internship
    created = client.post(
        "/api/v1/internships",
        json={
            "company_name": "Linear",
            "role": "Product Design Intern",
            "domain": "UI/UX Design",
            "internship_type": "Full-time",
            "work_mode": "Remote",
            "application_status": "Applied",
        },
        headers=_auth_headers(token),
    )
    assert created.status_code == 201
    internship_id = created.json()["id"]

    # List
    listed = client.get("/api/v1/internships", headers=_auth_headers(token)).json()
    assert len(listed) == 1
    assert listed[0]["company_name"] == "Linear"

    # Update status
    patched = client.patch(
        f"/api/v1/internships/{internship_id}/status",
        json={"application_status": "Interview Scheduled"},
        headers=_auth_headers(token),
    )
    assert patched.status_code == 200
    assert patched.json()["application_status"] == "Interview Scheduled"

    # Discover with personalized recommendations & filters
    disc = client.get("/api/v1/internships/discover?work_mode=Remote", headers=_auth_headers(token)).json()
    assert disc["is_demo_source"] is True
    assert len(disc["recommended"]) > 0
    assert all(item["work_mode"] == "Remote" for item in disc["results"])

    # Delete
    deleted = client.delete(f"/api/v1/internships/{internship_id}", headers=_auth_headers(token))
    assert deleted.status_code == 204
    assert client.get("/api/v1/internships", headers=_auth_headers(token)).json() == []
