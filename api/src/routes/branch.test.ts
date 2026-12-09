import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app';
import { resetBranches } from './branch';
import { branches as seedBranches } from '../seedData';

describe('Branch API', () => {
    beforeEach(() => {
        resetBranches();
    });

    it('should create a new branch', async () => {
        const newBranch = {
            branchId: 3,
            headquartersId: 1,
            name: "Eastside Branch",
            description: "Eastern district branch",
            address: "321 East St",
            contactPerson: "Emma Davis",
            email: "edavis@octo.com",
            phone: "555-0203"
        };
        const response = await request(app).post('/api/branches').send(newBranch);
        expect(response.status).toBe(201);
        expect(response.body).toEqual(newBranch);
    });

    it('should get all branches', async () => {
        const response = await request(app).get('/api/branches');
        expect(response.status).toBe(200);
        expect(response.body.length).toBe(seedBranches.length);
        response.body.forEach((branch: any, index: number) => {
            expect(branch).toMatchObject(seedBranches[index]);
        });
    });

    it('should get a branch by ID', async () => {
        const response = await request(app).get('/api/branches/1');
        expect(response.status).toBe(200);
        expect(response.body).toEqual(seedBranches[0]);
    });

    it('should update a branch by ID', async () => {
        const updatedBranch = {
            ...seedBranches[0],
            name: 'Updated Downtown Branch'
        };
        const response = await request(app).put('/api/branches/1').send(updatedBranch);
        expect(response.status).toBe(200);
        expect(response.body).toEqual(updatedBranch);
    });

    it('should delete a branch by ID', async () => {
        const response = await request(app).delete('/api/branches/1');
        expect(response.status).toBe(204);
    });

    it('should return 404 for non-existing branch', async () => {
        const response = await request(app).get('/api/branches/999');
        expect(response.status).toBe(404);
    });
});
