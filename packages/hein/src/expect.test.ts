import { AssertionError } from 'hein-assertion-utils';
import { rejects } from './assert';
import { expect } from './expect';

describe('expect', () => {
    describe('message', () => {
        it('should add context and keep the comparison details', () => {
            expect(() => expect(2, 'row count').to.equal(3)).to.throw(
                (error) =>
                    error instanceof AssertionError &&
                    error.message === 'row count: Expected 2 to equal 3' &&
                    error.stack?.includes(error.message) &&
                    error.actual === 2 &&
                    error.expected === 3
            );
        });

        it('should keep the message across chained assertions', () => {
            expect(() => expect([1, 2], 'scores').every.to.be.a.number().and.be.above(1)).to.throw(
                /^scores: Expected 1 to be greater than 1$/
            );
        });

        it('should preserve a message supplied to an individual assertion', () => {
            expect(() => expect([1], 'results').length.to.eq(2, 'wrong length')).to.throw(/^results: wrong length$/);
        });

        it('should not treat the message as an optional argument', () => {
            expect({ id: 1 }, 'user').to.have.property('id');
            expect(() => expect(100, 'estimate').to.be.in.ballpark(10, 0.2)).to.throw(/^estimate: Expected /);
        });

        it('should leave errors from the tested code unchanged', () => {
            const user = {
                get id(): number {
                    throw new Error('unavailable');
                }
            };
            expect(() => expect(user, 'user').to.have.property('id', 1)).to.throw(/^unavailable$/);
        });

        it('should add context to rejected assertions', async () => {
            await rejects(expect(Promise.resolve(), 'request').to.reject(), /^request: Expected Promise to reject$/);
        });
    });

    describe('size', () => {
        it('should not throw if length is above', () => {
            expect([1, 2]).length.to.be.above(1);
        });
    });

    it('should work with of', () => {
        expect([1, 2]).to.be.of.type('array');
    });

    describe('and', () => {
        it('should clear state', () => {
            expect(true).to.not.be.false().and.be.a.boolean();
            expect(() => {
                expect<any>(5).to.be.not.be.above(10).and.be.a.string();
            }).to.throw(/Expected number to be a\(n\) string/);
        });
    });

    describe('every', () => {
        it('should run assertion for every item in the array', () => {
            expect([1, 2, 3]).every.to.be.a.number();
        });

        it('should throw if one of the items does not match expectation', () => {
            expect(() => {
                expect<any[]>([1, 2, 'a']).every.to.be.a.number();
            }).to.throw(/Expected string to be a\(n\) number/);
        });

        it('should work with multiple expects on a single chain', () => {
            expect([1, 2, 3]).every.to.be.a.number().and.be.greaterThan(0);
        });

        it('should throw on second expect when chaining and it does not match expectation', () => {
            expect(() => {
                expect([1, 2, 3]).every.to.be.a.number().and.be.greaterThan(1);
            }).to.throw(/Expected 1 to be greater than 1/);
        });
    });
});
