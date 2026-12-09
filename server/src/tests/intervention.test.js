jest.mock('../models/Intervention', () => ({
  exists: jest.fn(),
  findOneAndUpdate: jest.fn(),
  findById: jest.fn(),
}));

const Intervention = require('../models/Intervention');
const { claim, changeStatus } = require('../services/intervention.service');

describe('Claim an intervention', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should successfully claim an available intervention', async () => {
    // 1. Create a technician
    const technician = {
      _id: 'technician123',
      disponible: true,
      location: {
        type: 'Point',
        coordinates: [-7.5898, 33.5731],
      },
    };

    Intervention.exists.mockResolvedValue(null);

    const updatedIntervention = {
      _id: 'intervention123',
      statut: 'affectee',
      technicien: technician._id,
    };

    Intervention.findOneAndUpdate.mockResolvedValue(updatedIntervention);

    // 4. Call the actual function we're testing
    const result = await claim(technician, 'intervention123', 10);

    // 5. Check the result
    expect(result.statut).toBe('affectee');
    expect(result.technicien).toBe(technician._id);
    expect(Intervention.findOneAndUpdate).toHaveBeenCalled();
  });


    test('should reject an unavailable technician', async () => {
      // 1. Create an unavailable technician
      const technician = {
        _id: 'technician123',
        disponible: false,
        location: {
          type: 'Point',
          coordinates: [-7.5898, 33.5731],
        },
      };

      // 2. Try to claim an intervention
      await expect(
        claim(technician, 'intervention123', 10)
      ).rejects.toThrow('Technician is not available');

      // 3. Make sure the intervention was not updated
      expect(Intervention.findOneAndUpdate).not.toHaveBeenCalled();
    });


    test('should reject finishing an intervention that has not started', async () => {
      // 1. Create a technician
      const technician = {
        _id: 'technician123',
      };

      // 2. Pretend the intervention exists and is assigned,
      // but has not started yet
      const intervention = {
        _id: 'intervention123',
        statut: 'affectee',
        technicien: {
          equals: (id) => id === technician._id,
        },
      };

      Intervention.findById.mockResolvedValue(intervention);

      // 3. Try to finish the intervention
      await expect(
        changeStatus(technician, 'intervention123', 'terminee')
      ).rejects.toThrow('Cannot move from affectee to terminee');

      // 4. Make sure no update happened
      expect(Intervention.findOneAndUpdate).not.toHaveBeenCalled();
    });


});
